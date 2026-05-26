using System;
using Application.Rooms.Commands;
using Application.Rooms.Dtos;
using AutoMapper;
using Domain;
using Application.Rooms;
using Application.Marketplace.Commands;
using Application.Marketplace.Dtos;

namespace Application.Core;

public class MappingProfiles : Profile
{
    public MappingProfiles()
    {
        CreateMap<Room, GetAllRoomsDto>();
        CreateMap<Rooms.Commands.Create.Command, Room>();

        CreateMap<MarketplaceAd, MarketplaceAdDto>()
            .ForMember(d => d.Condition, o => o.MapFrom(s => s.Condition.ToString()))
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()))
            .ForMember(d => d.SellerName, o => o.MapFrom(s => s.Seller != null ? s.Seller.DisplayName : null));
        CreateMap<CreateAd.Command, MarketplaceAd>();
    }
}
